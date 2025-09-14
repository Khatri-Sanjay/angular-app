import {Component, signal, computed, inject, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {UserService} from '../../service/user-service';
import {User} from '../../model/user';
import {UserList} from '../user/user-list';
import {Loader} from '../../shared/components/loader/loader';
import {ChartData, DashboardStats, LocationData} from '../../model/dashboard';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {UserForm} from '../user/user-form/user-form';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, UserList, Loader],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private userService = inject(UserService);
  private modalService = inject(NgbModal);

  users = signal<User[]>([]);
  loading = signal(true);
  lastSync = new Date().toLocaleTimeString();

  stats = computed<DashboardStats>(() => {
    const userData = this.users();
    const companies = new Set(userData.map(user => user.company.name));
    const companyCount = Array.from(companies).reduce((acc, company) => {
      acc[company] = userData.filter(user => user.company.name === company).length;
      return acc;
    }, {} as Record<string, number>);

    const entries = Object.entries(companyCount);
    const topCompany = entries.length
      ? entries.reduce((a, b) => a[1] > b[1] ? a : b)[0]
      : 'N/A';

    return {
      totalUsers: userData.length,
      totalCompanies: companies.size,
      avgUsersPerCompany: userData.length / companies.size || 0,
      topCompany
    };
  });

  companyData = computed<ChartData[]>(() => {
    const userData = this.users();
    const companyCount = userData.reduce((acc, user) => {
      acc[user.company.name] = (acc[user.company.name] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(companyCount)
      .map(([name, value]) => ({name, value}))
      .sort((a, b) => b.value - a.value);
  });

  locationData = computed<LocationData[]>(() => {
    const userData = this.users();
    const locationCount = userData.reduce((acc, user) => {
      const key = user.address.city;
      if (!acc[key]) {
        acc[key] = {
          city: user.address.city,
          count: 0,
          lat: parseFloat(user.address.geo.lat),
          lng: parseFloat(user.address.geo.lng)
        };
      }
      acc[key].count++;
      return acc;
    }, {} as Record<string, LocationData>);

    return Object.values(locationCount).sort((a, b) => b.count - a.count);
  });

  cards = [
    {
      label: 'Total Users',
      value: () => this.stats().totalUsers,
      icon: 'bi-people',
      bg: 'bg-primary'
    },
    {
      label: 'Companies',
      value: () => this.stats().totalCompanies,
      icon: 'bi-building',
      bg: 'bg-success'
    },
    {
      label: 'Avg Users/Company',
      value: () => this.stats().avgUsersPerCompany.toFixed(1),
      icon: 'bi-graph-up',
      bg: 'bg-info'
    },
    {
      label: 'Top Company',
      value: () => this.stats().topCompany,
      icon: 'bi-trophy',
      bg: 'bg-warning'
    }
  ];

  ngOnInit() {
    this.loadUsers();
  }

  private loadUsers() {
    this.loading.set(true);
    this.userService.users$.subscribe(users => {
      this.users.set(users);
      this.loading.set(false);
    });

    if (this.users().length === 0) {
      this.userService.fetchUsers();
    }
  }

  getColor(index: number): string {
    const colors = [
      '#0d6efd', '#198754', '#dc3545', '#ffc107', '#6f42c1',
      '#fd7e14', '#20c997', '#6610f2', '#d63384', '#fd7e14'
    ];
    return colors[index % colors.length];
  }

  refreshData() {
    this.lastSync = new Date().toLocaleTimeString();
    this.loadUsers();
  }

  addNewUser() {
    const modalRef = this.modalService.open(UserForm, {size: 'lg'});

    modalRef.result.then(
      (result) => {
        if (result === 'Confirmed') {
          this.refreshData();
        }
      },
      (reason) => {
        console.log('Modal dismissed:', reason);
      }
    );
  }


  exportData() {
    const dataStr = JSON.stringify(this.users(), null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'users-data.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }

  viewAnalytics() {
    console.log('View analytics clicked');
  }

  generateReport() {
    console.log('Generate report clicked');
  }
}
