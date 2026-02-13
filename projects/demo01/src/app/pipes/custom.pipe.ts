import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterByLength'
})
export class CustomPipe implements PipeTransform {

  transform(value: string[], minLength: number): string[] {
    return value.filter((value: string | any[]) => value.length >= minLength);
  }

}


