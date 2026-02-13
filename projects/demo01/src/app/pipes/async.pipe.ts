import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
  name: 'myCustomAsync'
})
export class MyCustomAsyncPipe implements PipeTransform {
  transform(value: any): any {
    // Your logic here
    return value;
  }
}
