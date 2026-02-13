import { EventEmitter, Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private eventSource?: EventSource;
  private _notifications = new BehaviorSubject<any[]>([]);
  notifications$ = this._notifications.asObservable();
  constructor(private zone: NgZone) {}

  private refIdSubject = new BehaviorSubject<any>(null);
  refIdChanged = this.refIdSubject.asObservable();

setRefId(id: any) {
  this.clearRefId();
    console.log('setRefId called →', id);
  this.refIdSubject.next(id);
  // setTimeout(() => this.clearRefId(), 30000);
  }

  getRefId() {
    return this.refIdSubject.getValue();
  }

  clearRefId() {
    console.log('🧹 RefId cleared');
    this.refIdSubject.next(null);
  }

  subscribe(userKey: string) {
    if (this.eventSource) return; // avoid duplicate connection
    this.eventSource = new EventSource(`http://localhost:1111/notifications/sse?key=${userKey}`);

    this.eventSource.addEventListener('notification', (event: any) => {
      const data = JSON.parse(event.data);
      this.zone.run(() => {
        // Alert ya toast dikhana optional
        // alert("🔔 " + data.message);
console.log(data);
        // Current list me add karo
        const current = this._notifications.value;
        this._notifications.next([data, ...current]);

        console.log(current)
      });
    });

    this.eventSource.onerror = (error) => {
      console.error('SSE Error:', error);
      this.eventSource?.close();
      this.eventSource = undefined;
    };
  }

  // ✅ Get current notification list
  getNotifications() {
    return this._notifications.value;
  }

  // ✅ Close connection
  close() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = undefined;
    }
  }
}
