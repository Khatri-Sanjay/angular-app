import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-data-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card h-100 bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <ng-content select="[card-header]"></ng-content>
      <ng-content select="[card-body]"></ng-content>
      <ng-content select="[card-footer]"></ng-content>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .card {
      position: relative;
      backdrop-filter: blur(10px);
      background: linear-gradient(145deg, #ffffff, #f1f5f9);
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
    }

    [card-header] {
      padding: 1.5rem;
      background: linear-gradient(to right, #2563eb, #1e40af);
      color: white;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    [card-body] {
      padding: 1.5rem;
      font-size: 0.95rem;
      color: #1f2937;
    }

    [card-footer] {
      padding: 1rem 1.5rem;
      background: #f8fafc;
      border-top: 1px solid rgba(0, 0, 0, 0.05);
    }
  `
})
export class DataCard {}
