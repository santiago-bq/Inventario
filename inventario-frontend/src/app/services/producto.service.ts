import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Producto, PageProducto } from '../models/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private baseUrl = 'http://localhost:8080/productos';

  constructor(private http: HttpClient) {}

  obtenerProductos(
    page: number = 0,
    size: number = 5
  ): Observable<PageProducto> {

    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PageProducto>(
      this.baseUrl,
      { params }
    );
  }

  obtenerProducto(id: number): Observable<Producto> {

    return this.http.get<Producto>(
      `${this.baseUrl}/${id}`
    );
  }

  agregarProducto(producto: Producto): Observable<Producto> {

    return this.http.post<Producto>(
      this.baseUrl,
      producto
    );
  }

  actualizarProducto(
    id: number,
    producto: Producto
  ): Observable<Producto> {

    return this.http.put<Producto>(
      `${this.baseUrl}/${id}`,
      producto
    );
  }

  eliminarProducto(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.baseUrl}/${id}`
    );
  }

  buscarPorNumeroInventario(numero: number): Observable<Producto> {
    return this.http.get<Producto>(
      `${this.baseUrl}/numero/${numero}`
    );
  }

  buscarPorSerial(serial: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      `${this.baseUrl}/serial/${encodeURIComponent(serial)}`
    );
  }

  buscarPorTipo(tipo: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      `${this.baseUrl}/tipo/${encodeURIComponent(tipo)}`
    );
  }

  buscarPorMarca(marca: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      `${this.baseUrl}/marca/${encodeURIComponent(marca)}`
    );
  }

  buscarPorEstado(estado: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      `${this.baseUrl}/estado/${encodeURIComponent(estado)}`
    );
  }

  buscarPorCategoria(categoria: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      `${this.baseUrl}/categoria/${encodeURIComponent(categoria)}`
    );
  }
}