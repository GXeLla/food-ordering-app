export interface IProducts {
  name: string,
  price: number,
  nuts: true,
  image: string,
  vegeterian: true,
  spiciness: number;  // აუცილებელია ფილტრისთვის
  categoryId: number; // აუცილებელია კატეგორიისთვის
}

export interface IProductData extends IProducts {
  id: number;
}

export interface ICart extends IProductData {
  quantity: number;
}

export interface IAddToCart extends IProducts {
  quantity: number;
}
