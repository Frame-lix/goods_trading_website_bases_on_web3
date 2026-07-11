// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract MarketplaceEscrow is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum EscrowStatus {
        NONE,
        FUNDED,
        RELEASED,
        REFUNDED,
        DISPUTED
    }

    struct Escrow {
        address buyer;
        address payable seller;
        address token;
        uint256 amount;
        EscrowStatus status;
    }

    uint256 public nextEscrowId = 1;
    mapping(uint256 => Escrow) public escrows;

    event EscrowCreated(
        uint256 indexed escrowId,
        address indexed buyer,
        address indexed seller,
        address token,
        uint256 amount
    );
    event EscrowReleased(uint256 indexed escrowId, address indexed seller, uint256 amount);
    event EscrowRefunded(uint256 indexed escrowId, address indexed buyer, uint256 amount);
    event EscrowDisputed(uint256 indexed escrowId, address indexed openedBy);
    event OrderCreated(
        uint256 indexed escrowId,
        address indexed buyer,
        address indexed seller,
        address token,
        uint256 amount
    );
    event OrderPaid(uint256 indexed escrowId, address indexed buyer, uint256 amount);
    event OrderReleased(uint256 indexed escrowId, address indexed seller, uint256 amount);
    event OrderCancelled(uint256 indexed escrowId, address indexed buyer, uint256 amount);
    event DisputeOpened(uint256 indexed escrowId, address indexed openedBy);
    event DisputeResolved(uint256 indexed escrowId, address indexed recipient, uint256 amount);

    constructor(address initialOwner) Ownable(initialOwner) {}

    function createNativeEscrow(address payable seller) external payable nonReentrant returns (uint256 escrowId) {
        require(seller != address(0), "MarketplaceEscrow: seller is zero");
        require(seller != msg.sender, "MarketplaceEscrow: seller is buyer");
        require(msg.value > 0, "MarketplaceEscrow: amount is zero");

        escrowId = _storeEscrow(msg.sender, seller, address(0), msg.value);
    }

    function createTokenEscrow(
        address payable seller,
        IERC20 token,
        uint256 amount
    ) external nonReentrant returns (uint256 escrowId) {
        require(seller != address(0), "MarketplaceEscrow: seller is zero");
        require(seller != msg.sender, "MarketplaceEscrow: seller is buyer");
        require(address(token) != address(0), "MarketplaceEscrow: token is zero");
        require(amount > 0, "MarketplaceEscrow: amount is zero");

        token.safeTransferFrom(msg.sender, address(this), amount);
        escrowId = _storeEscrow(msg.sender, seller, address(token), amount);
    }

    function release(uint256 escrowId) external nonReentrant {
        Escrow storage escrow = escrows[escrowId];
        require(escrow.status == EscrowStatus.FUNDED, "MarketplaceEscrow: not funded");
        require(msg.sender == escrow.buyer, "MarketplaceEscrow: only buyer");

        escrow.status = EscrowStatus.RELEASED;
        _payout(escrow.token, escrow.seller, escrow.amount);

        emit EscrowReleased(escrowId, escrow.seller, escrow.amount);
        emit OrderReleased(escrowId, escrow.seller, escrow.amount);
    }

    function refund(uint256 escrowId) external nonReentrant {
        Escrow storage escrow = escrows[escrowId];
        require(escrow.status == EscrowStatus.FUNDED, "MarketplaceEscrow: not funded");
        require(msg.sender == escrow.seller, "MarketplaceEscrow: only seller");

        escrow.status = EscrowStatus.REFUNDED;
        _payout(escrow.token, payable(escrow.buyer), escrow.amount);

        emit EscrowRefunded(escrowId, escrow.buyer, escrow.amount);
        emit OrderCancelled(escrowId, escrow.buyer, escrow.amount);
    }

    function openDispute(uint256 escrowId) external nonReentrant {
        Escrow storage escrow = escrows[escrowId];
        require(escrow.status == EscrowStatus.FUNDED, "MarketplaceEscrow: not funded");
        require(msg.sender == escrow.buyer || msg.sender == escrow.seller, "MarketplaceEscrow: not participant");

        escrow.status = EscrowStatus.DISPUTED;

        emit EscrowDisputed(escrowId, msg.sender);
        emit DisputeOpened(escrowId, msg.sender);
    }

    function resolveDispute(uint256 escrowId, bool refundBuyer) external onlyOwner nonReentrant {
        Escrow storage escrow = escrows[escrowId];
        require(escrow.status == EscrowStatus.DISPUTED, "MarketplaceEscrow: not disputed");

        address payable recipient = refundBuyer ? payable(escrow.buyer) : escrow.seller;
        escrow.status = refundBuyer ? EscrowStatus.REFUNDED : EscrowStatus.RELEASED;
        _payout(escrow.token, recipient, escrow.amount);

        emit DisputeResolved(escrowId, recipient, escrow.amount);
    }

    function getEscrow(uint256 escrowId) external view returns (Escrow memory) {
        return escrows[escrowId];
    }

    function _storeEscrow(
        address buyer,
        address payable seller,
        address token,
        uint256 amount
    ) private returns (uint256 escrowId) {
        escrowId = nextEscrowId++;
        escrows[escrowId] = Escrow({
            buyer: buyer,
            seller: seller,
            token: token,
            amount: amount,
            status: EscrowStatus.FUNDED
        });

        emit EscrowCreated(escrowId, buyer, seller, token, amount);
        emit OrderCreated(escrowId, buyer, seller, token, amount);
        emit OrderPaid(escrowId, buyer, amount);
    }

    function _payout(address token, address payable recipient, uint256 amount) private {
        if (token == address(0)) {
            (bool sent, ) = recipient.call{value: amount}("");
            require(sent, "MarketplaceEscrow: native transfer failed");
            return;
        }

        IERC20(token).safeTransfer(recipient, amount);
    }
}
