import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MovieService } from '../services/movie';
import { Saved } from '../services/saved';

@Component({
  selector: 'app-saved-movies',
  imports: [RouterLink],
  templateUrl: './saved-movies.html',
  styleUrl: './saved-movies.css'
})
export class SavedMovies {

  private movieService = inject(MovieService);
  private savedService = inject(Saved);

  loading = this.movieService.isLoading;

  savedMovies = computed(() =>
    this.movieService.movieList().filter(movie =>
      this.savedService.saved().includes(movie.id)
    )
  );
}
