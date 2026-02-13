import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'uppercase'
})
export class UppercasePipe{
  myString: string = 'This is a STRING in Mixed CASE';

}
