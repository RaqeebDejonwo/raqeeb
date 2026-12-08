import { Injectable, signal, effect, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class Saved {
  private snackBar = inject(MatSnackBar);

  private savedIds = signal<number[]>(this.loadSaved());

  saved = this.savedIds.asReadonly();

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          'movies.saved',
          JSON.stringify(this.savedIds())
        );
      } catch {
        console.log('Unable to save movie IDs');
      }
    });
  }

  private loadSaved(): number[] {
    try {
      const data = localStorage.getItem('movies.saved');

      if (data) {
        return JSON.parse(data);
      }
    } catch {
      return [];
    }

    return [];
  }

  toggle(id: number) {
    if (this.isSaved(id)) {
      this.savedIds.update(ids => ids.filter(item => item !== id));

      this.snackBar.open('Movie removed from saved list', 'Dismiss', {
        duration: 3000
      });

    } else {
      this.savedIds.update(ids => [...ids, id]);

      this.snackBar.open('Movie saved successfully', 'Dismiss', {
        duration: 3000
      });
    }
  }

  isSaved(id: number): boolean {
    return this.savedIds().includes(id);
  }
}
