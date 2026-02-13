import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
 private searchTermSource = new BehaviorSubject<string>('');  // Default empty string
  searchTerm$ = this.searchTermSource.asObservable();          // Observable for subscription

  setSearchTerm(term: string) {
    this.searchTermSource.next(term); // Update current search term
  }}
