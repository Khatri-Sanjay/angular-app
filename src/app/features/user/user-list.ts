import {Component, signal, inject, OnInit} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs';
import {UserService} from '../../service/user-service';
import {Router} from '@angular/router';
import {CommonModule} from '@angular/common';
import {User} from '../../model/user';
import {CommonTable} from '../../shared/components/common-table/common-table';
import {TableConfig} from '../../shared/components/common-table/model/common-table';
import {SessionType, StorageUtil} from '../../crux/utils/storage.utils';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommonTable],
  templateUrl: './user-list.html',
  styles: ``
})
export class UserList implements OnInit {
  searchControl = new FormControl('');
  tableConfig = signal<TableConfig | null>(null);

  userService = inject(UserService);
  router = inject(Router);

  ngOnInit() {
    this.setTableConfig();

    const savedLayout = StorageUtil.getItem(SessionType.Layout) as 'table' | 'card';
    if (savedLayout) {
      this.tableConfig.update(config => ({
        ...config!,
        viewMode: savedLayout
      }));
    }

    this.userService.users$.subscribe(users => {
      this.tableConfig.update(config => ({
        ...config!,
        data: users.map((user, index) => ({...user, index: index + 1})),
        loading: false,
        error: users.length === 0 ? 'No users loaded.' : null
      }));
    });

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(value => {
      this.router.navigate([], {
        queryParams: {search: value || null},
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
      this.tableConfig.update(config => ({
        ...config!,
        filterConfig: {...config!.filterConfig, filters: value || ''}
      }));
    });

    if (this.tableConfig()?.data?.length === 0) {
      this.tableConfig.update(config => ({...config!, loading: true}));
      this.userService.fetchUsers();
    }
  }

  setTableConfig() {
    const config: TableConfig = {
      title: 'User List',
      tableId: 'user-list-table',
      columns: [
        {field: 'index', header: 'S.N'},
        {field: 'name', header: 'Name'},
        {field: 'username', header: 'Username'},
        {field: 'email', header: 'Email'},
        {field: 'phone', header: 'Contact'},
        {
          field: 'action', header: 'Action',
          actions: [
            {
              label: 'View',
              action: (item: User) => this.router.navigate(['/user', item.id], {queryParamsHandling: 'preserve'})
            }
          ]
        }
      ],
      filterConfig: {
        formControls: [
          {label: 'Name', type: 'text', name: 'name'},
          {label: 'Email', type: 'text', name: 'email'},
        ]
      },
      data: [],
      pagination: {
        pageSize: 5,
        pageNumber: 1
      },
      loading: false,
      error: null
    }
    this.tableConfig.set(config);
  }
}
