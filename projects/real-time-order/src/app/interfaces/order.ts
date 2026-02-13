import { Time } from "@angular/common";
import { OrderItem } from "./order-item";
import { User } from "./user";

export interface Order {
  id: number;
  userId: number;
  userName:string;
  createAt: Date;
  totalAmmount: number;
  status: string;
  paymentType : string;
  orderItems : OrderItem[];
}
