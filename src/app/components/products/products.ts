import { Component, inject, signal, computed } from '@angular/core';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';
import { IProductData } from '../../interfaces';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  public apiService = inject(Api);

  // ფილტრების სიგნალები
  searchTerm = signal<string>('');
  selectedPrice = signal<number>(250);
  selectedSpiciness = signal<string>('all');
  selectedCategory = signal<string>('all');

  // ფილტრაციის მთავარი ლოგიკა
  filteredProducts = computed(() => {
    const products = this.apiService.products();
    const term = this.searchTerm().toLowerCase();
    const maxPrice = this.selectedPrice();
    const spice = this.selectedSpiciness();
    const cat = this.selectedCategory();

    return products.filter((p: IProductData) => {
      // სახელით ფილტრი
      const nameMatch = p.name.toLowerCase().includes(term);
      // ფასით ფილტრი
      const priceMatch = p.price <= maxPrice;
      // სიმწარით ფილტრი
      let spiceMatch = true;
      if (spice === 'spicy') spiceMatch = p.spiciness > 0;
      if (spice === 'mild') spiceMatch = p.spiciness === 0;
      // კატეგორიით ფილტრი
      const catMatch = cat === 'all' || p.categoryId === Number(cat);

      return nameMatch && priceMatch && spiceMatch && catMatch;
    });
  });

  constructor() {
    this.apiService.loadProducts();
  }

  // დამხმარე ფუნქციები Input-ებისთვის
  handleSearch(ev: Event) {
    this.searchTerm.set((ev.target as HTMLInputElement).value);
  }

  handlePrice(ev: Event) {
    this.selectedPrice.set(Number((ev.target as HTMLInputElement).value));
  }

  handleSpice(ev: Event) {
    this.selectedSpiciness.set((ev.target as HTMLSelectElement).value);
  }

  handleCategory(ev: Event) {
    this.selectedCategory.set((ev.target as HTMLSelectElement).value);
  }
}
