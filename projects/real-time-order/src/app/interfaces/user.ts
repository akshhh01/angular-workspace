import { Address } from './address';
import { Order } from "./order";

export interface User {
  id : number,
  username : string ,
  email : string,
  password : string,
  createAt : Date,
  role : string,
  orders : Order[];
  addresses : Address[];
}
