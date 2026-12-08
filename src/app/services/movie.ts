
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Movie, TVMazeShow } from '../movie';
import { APP_CONFIG } from '../config/app.config.token';

@Injectable()
export class MovieService {

  private config = inject(APP_CONFIG);
  private http = inject(HttpClient);

  private userMovies = signal<Movie[]>(this.loadUserMovies());

  private movies = signal<Movie[]>([
    {
      id: 1,
      title: 'Invincible',
      year: 2021,
      genre: 'Action',
      directors: ['Robert Kirkman'],
      cast: ['Mark Grayson', 'Omni-Man'],
      rating: 8.7,
      image: '/images/invincible.jpeg',
    },
    {
      id: 2,
      title: 'All American',
      year: 2018,
      genre: 'Comedy',
      directors: ['April Blair'],
      cast: ['Spencer James', 'Olivia Baker'],
      rating: 7.6,
      image: '/images/all-american.jpeg',
    },
    {
      id: 3,
      title: 'Snowfall',
      year: 2017,
      genre: 'Comedy',
      directors: ['John Singleton'],
      cast: ['Franklin Saint', 'Leon Simmons'],
      rating: 8.4,
      image: '/images/snowfall.jpeg',
    },
    {
      id: 4,
      title: 'Power',
      year: 2014,
      genre: 'Action',
      directors: ['Courtney Kemp'],
      cast: ['Ghost', 'Tariq'],
      rating: 8.1,
      image: '/images/powers.jpeg',
    },
    {
      id: 5,
      title: 'Suits',
      year: 2011,
      genre: 'Comedy',
      directors: ['Aaron Korsh'],
      cast: ['Harvey Specter', 'Mike Ross'],
      rating: 8.4,
      image: '/images/suits.jpeg',
    },
    {
      id: 6,
      title: 'The Dark Knight',
      year: 2008,
      genre: 'Action',
      directors: ['Christopher Nolan'],
      cast: ['Batman', 'Joker'],
      rating: 9.0,
      image: '/images/dark-knight.jpeg',
    },
  ]);

  movieList = computed(() => [
    ...this.movies(),
    ...this.userMovies()
  ]);

  isLoading = signal(false);
  error = signal<string | null>(null);

  actionMovies = computed(() =>
    this.movieList().filter(
      movie => movie.genre === this.config.defaultCategory
    )
  );

  highRatedActionMovies = computed(() =>
    this.actionMovies().filter(
      movie => movie.rating && movie.rating >= 8.5
    )
  );

  movieSummary = computed(() =>
    'There are ' + this.movieList().length + ' movies in the collection.'
  );

  constructor() {
    effect(() => {
      console.log('Movie count is now:', this.movieList().length);
    });

    effect(() => {
      try {
        localStorage.setItem(
          'movies.userCreated',
          JSON.stringify(this.userMovies())
        );
      } catch {
        console.log('Unable to save user-created movies');
      }
    });

    this.loadMovies();
  }

  private loadUserMovies(): Movie[] {
    try {
      const data = localStorage.getItem('movies.userCreated');

      if (data) {
        const movies = JSON.parse(data);

        if (Array.isArray(movies)) {
          return movies;
        }
      }
    } catch {
      return [];
    }

    return [];
  }

  addMovie(newMovie: Movie): void {
    const duplicateMovie: boolean = this.movieList().some(
      movie => movie.id === newMovie.id
    );

    if (duplicateMovie) {
      console.log('A movie with this ID already exists.');
      return;
    }

    this.userMovies.update(list => [...list, newMovie]);
  }

  getMovieById(id: number): Movie | undefined {
    return this.movieList().find(movie => movie.id === id);
  }

  updateMovie(updatedMovie: Movie): void {
    this.movies.update(list =>
      list.map(movie =>
        movie.id === updatedMovie.id ? updatedMovie : movie
      )
    );

    this.userMovies.update(list =>
      list.map(movie =>
        movie.id === updatedMovie.id ? updatedMovie : movie
      )
    );
  }

  deleteMovie(id: number): void {
    this.movies.update(list =>
      list.filter(movie => movie.id !== id)
    );

    this.userMovies.update(list =>
      list.filter(movie => movie.id !== id)
    );
  }

  convertTVMazeShow(show: TVMazeShow): Movie {
    return {
      id: show.id,
      title: show.name,
      year: show.premiered ? Number(show.premiered.substring(0, 4)) : 0,
      genre: show.genres[0] || 'Unknown',
      directors: [],
      cast: [],
      rating: show.rating.average ?? 0,
      image: show.image?.medium || ''
    };
  }

  // Bonus: Search movies using the TVMaze API
  searchMovies(query: string) {
    return this.http.get<{ show: TVMazeShow }[]>(
      `${this.config.apiBaseUrl}/search/shows`,
      {
        params: { q: query }
      }
    );
  }

  loadMovies(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.http.get<TVMazeShow[]>(`${this.config.apiBaseUrl}/shows`, {
      params: { page: 0 }
    }).subscribe({
      next: (shows) => {
        const movies = shows.map(show => this.convertTVMazeShow(show));
        this.movies.set(movies);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Could not load movies from the API.');
        this.isLoading.set(false);
      }
    });
  }
}
