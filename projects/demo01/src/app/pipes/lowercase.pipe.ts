import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'lowercase'
})
export class LowercasePipe {
  myString: string = 'This is a STRING in Mixed CASE';
}
