import { Directive, input, output, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Directive({
  selector: '[appConfirm]',
  host: {
    '(click)': 'confirmDelete()'
  }
})
export class Confirm {
  private dialog = inject(MatDialog);

  question = input('Are you sure?', { alias: 'appConfirm' });

  confirmed = output<void>();

  confirmDelete() {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: this.question()
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.confirmed.emit();
      }
    });
  }
}
