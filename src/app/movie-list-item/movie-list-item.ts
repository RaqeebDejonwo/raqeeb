import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TitleCasePipe, UpperCasePipe, DecimalPipe } from '@angular/common';
import { Movie } from '../movie';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { TitleShortenerPipe } from '../pipes/title-shortener-pipe';
import { GenreLabelPipe } from '../pipes/genre-label-pipe';
import { Confirm } from '../directives/confirm';
import { Highlight } from '../directives/highlight';

export interface MovieEvent {
  id: number;
  action: 'opened' | 'favourited' | 'delete';
}

@Component({
  selector: 'app-movie-list-item',
  hostDirectives: [
    {
      directive: Highlight,
      inputs: ['appHighlight: highlightColor']
    }
  ],
  imports: [
    RouterLink,
    TitleCasePipe,
    UpperCasePipe,
    DecimalPipe,
    TitleShortenerPipe,
    GenreLabelPipe,
    Confirm,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './movie-list-item.html',
  styleUrl: './movie-list-item.css',
})
export class MovieListItem {
  item = input.required<Movie>();
  movieEvent = output<MovieEvent>();

  openMovie() {
    this.movieEvent.emit({
      id: this.item().id,
      action: 'opened',
    });
  }

  deleteMovie() {
    this.movieEvent.emit({
      id: this.item().id,
      action: 'delete',
    });
  }
}
