import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SavedMovies } from './saved-movies';

describe('SavedMovies', () => {
  let component: SavedMovies;
  let fixture: ComponentFixture<SavedMovies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SavedMovies],
    }).compileComponents();

    fixture = TestBed.createComponent(SavedMovies);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
