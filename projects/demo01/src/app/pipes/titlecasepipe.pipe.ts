import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'titlecasepipe'
})
export class TitlecasepipePipe {
  myString: string = 'this is a sentence in lowercase.';
}
