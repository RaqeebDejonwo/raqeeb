import { Component, inject, computed, signal, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  MovieEvent,
  MovieListItem
} from '../movie-list-item/movie-list-item';
import { MovieService } from '../services/movie';
import { Highlight } from '../directives/highlight';
import { SavedMovies } from '../saved-movies/saved-movies';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-movie-list',
  imports: [
    MovieListItem,
    RouterLink,
    Highlight,
    SavedMovies,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule
  ],
  templateUrl: './movie-list.html',
  styleUrl: './movie-list.css',
})
export class MovieList {
  private movieService = inject(MovieService);
  private snackBar = inject(MatSnackBar);

  movies = this.movieService.movieList;
  actionMovies = this.movieService.actionMovies;
  highRatedActionMovies = this.movieService.highRatedActionMovies;
  movieSummary = this.movieService.movieSummary;

  searchTerm = signal(this.loadSearch());

  pageIndex = signal(0);
  pageSize = signal(10);

  filteredMovies = computed(() =>
    this.movies().filter(movie =>
      movie.title.toLowerCase().includes(
        this.searchTerm().toLowerCase()
      )
    )
  );

  paginatedMovies = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    const end = start + this.pageSize();

    return this.filteredMovies().slice(start, end);
  });

  isLoading = this.movieService.isLoading;
  error = this.movieService.error;

  constructor() {
    effect(() => {
      try {
        localStorage.setItem('movies.search', this.searchTerm());
      } catch {
        console.log('Unable to save search term');
      }
    });
  }

  private loadSearch(): string {
    try {
      return localStorage.getItem('movies.search') || '';
    } catch {
      return '';
    }
  }

  updateSearch(value: string): void {
    this.searchTerm.set(value);
    this.pageIndex.set(0);
  }

  handlePageEvent(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  handleMovieEvent(event: MovieEvent): void {
    console.log('Movie ID:', event.id);
    console.log('Action:', event.action);

    if (event.action === 'delete') {
      this.movieService.deleteMovie(event.id);

      this.snackBar.open('Movie deleted successfully', 'Dismiss', {
        duration: 3000
      });
    }
  }
}
