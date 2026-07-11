import { OrderStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

const variantByStatus: Record<OrderStatus, "default" | "secondary" | "outline" | "success" | "warm"> = {
  PENDING_PAYMENT: "warm",
  PAID: "default",
  SHIPPED: "secondary",
  COMPLETED: "success",
  CANCELLED: "outline",
  DISPUTED: "warm"
};

export function OrderStatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  return <Badge variant={variantByStatus[status]}>{label}</Badge>;
}
