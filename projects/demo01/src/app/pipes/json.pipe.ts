import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'json'
})
export class JsonPipe {
  myObject: any = {
    name: 'John',
    age: 30,
    email: 'john@example.com'
  };
}
