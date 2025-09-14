import {Component, inject, OnInit, signal, WritableSignal} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {User} from '../../../model/user';
import {UserService} from '../../../service/user-service';
import {Loader} from '../../../shared/components/loader/loader';
import {Error} from '../../../shared/components/error/error';
import {Location} from '@angular/common';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [
    Loader,
    Error
  ],
  templateUrl: './user-detail.html',
  styleUrl: './user-detail.scss'
})
export class UserDetail implements OnInit {
  user: WritableSignal<User | null> = signal<User | null>(null);
  loading = signal<boolean>(false);
  error = signal<string>('');

  route = inject(ActivatedRoute);
  userService = inject(UserService);
  location: Location = inject(Location);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (!id) {
        this.loading.set(false);
        this.error.set('Invalid user ID');
        return;
      }

      this.loading.set(true);
      this.error.set('');

      this.userService.getUser(id).subscribe({
        next: (user) => {
          this.loading.set(false);
          if (user) {
            this.user.set(user);
          } else {
            this.error.set('User not found');
          }
        },
        error: () => {
          this.loading.set(false);
          this.error.set('Failed to load user details');
        }
      });
    });
  }

  backToList() {
    this.location.back();
  }

  getUserInitials(userDetail: User): string {
    const name = userDetail?.name;
    if (!name) return '';

    const [firstName, lastName] = name.split(' ');
    const firstInitial = firstName?.charAt(0) || '';
    const lastInitial = lastName?.charAt(0) || '';

    return `${firstInitial}${lastInitial}`;
  }

  openMap(address: {
    street?: string;
    suite?: string;
    city?: string;
    zipcode?: string;
    geo?: {
      lat?: string;
      lng?: string;
    };
  }) {
    let mapUrl: string;

    const hasCoordinates = address?.geo?.lat && address?.geo?.lng;

    if (hasCoordinates) {
      const lat = address?.geo?.lat;
      const lng = address?.geo?.lng;
      mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
    } else {
      const fullAddress = [address.street, address.suite, address.city, address.zipcode]
        .filter(Boolean)
        .join(', ');

      if (!fullAddress) {
        console.warn('Address is missing or incomplete.');
        return;
      }

      const encodedAddress = encodeURIComponent(fullAddress);
      mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
    }

    window.open(mapUrl, '_blank');
  }

  sendMessage(phone: any): void {
    if (phone) {
      window.open(`sms:${phone}`, '_self');
    } else {
      alert('Phone number is not available.');
    }
  }

  makeCall(phone: any): void {
    if (phone) {
      window.open(`tel:${phone}`, '_self');
    } else {
      alert('Phone number is not available.');
    }
  }

  sendEmail(email: any): void {
    if (email) {
      window.open(`mailto:${email}`, '_self');
    } else {
      alert('Email address is not available.');
    }
  }

  async shareProfile(user: User | null): Promise<void> {
    if (!user) {
      console.error('Unable to share');
      return;
    }

    const profileUrl = `${window.location.origin}/users/${user.id}`;

    const shareText = `
      ${user.name} — ${user.company.name}
      Email: ${user.email}
      Website: ${user.website}

      Profile: ${profileUrl}
    `.trim();

    const shareData = {
      title: `${user.name}'s Profile`,
      text: shareText,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        alert('Sharing was cancelled or failed.');
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        alert('Profile information copied to clipboard');
      } catch (err) {
        prompt('Copy this profile info:', shareText);
      }
    }
  }


}
