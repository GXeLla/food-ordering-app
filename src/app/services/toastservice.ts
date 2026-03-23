import { Injectable, signal } from '@angular/core';

type ToastType = 'success' | 'error';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  toasts = signal<Array<{ id: number; message: string; type: ToastType }>>([]);
  private idCounter = 1;

  show(message: string, type: ToastType = 'success', duration = 3000) {
    const id = this.idCounter++;
    this.toasts.update((t) => [...t, { id, message, type }]);
    setTimeout(() => this.remove(id), duration);
  }

  remove(id: number) {
    this.toasts.set(this.toasts().filter((t) => t.id !== id));
  }
}
