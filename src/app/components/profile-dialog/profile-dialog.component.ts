import { CommonModule } from '@angular/common';
import { Component, inject, NgModule } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';


@Component({
  selector: 'app-profile-dialog',
  standalone:true,
  imports:[CommonModule],
  templateUrl: './profile-dialog.component.html',
  styleUrls: ['./profile-dialog.component.css']
})
export class ProfileDialogComponent {
  options = [
    { label: 'Profile', action: '/user-details' ,icon:'ri-user-settings-fill'},
    { label: 'Settings', action: 'settings', icon:'ri-settings-2-fill' },
    { label: 'Logout', action: 'logout',icon:'ri-logout-circle-r-line' }
  ];

  constructor(private dialogRef: MatDialogRef<ProfileDialogComponent>) {}
 router=inject(Router)
  onOptionSelect(action: string) {

    this.router.navigate(['/user-details'])
    this.dialogRef.close(action);
  }
}