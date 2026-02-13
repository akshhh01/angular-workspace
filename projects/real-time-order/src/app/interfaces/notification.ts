import { User } from "./user";

export interface Notification {

  id: number;
  message: string;
  createdAt: Date;
  referenceId: number; // jaise orderId/messageId
  type: string;
  userid : number;

}
