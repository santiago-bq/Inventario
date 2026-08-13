import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProductoService } from '../../services/producto.service';
import { Producto, PageProducto } from '../../models/producto.model';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-crear-producto',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './crear-producto.html',
  styleUrl: './crear-producto.css'
})
export class CrearProducto implements OnInit {

  producto: Producto = {
    numeroInventario: '',
    serial: '',
    tipo: '',
    marca: '',
    estado: '',
    cable: '',
    categoria: '',
    observacion: ''
  };

  get categorias(): string[] {
    return this.categoriaService.obtenerCategorias();
  }

  mostrarNuevaCategoria = false;

  nuevaCategoria = '';

  guardando = false;

  cargandoNumero = true;

  mensajeError = '';

  constructor(
    private productoService: ProductoService,
    private router: Router,
    private categoriaService: CategoriaService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.generarNumeroInventario();
  }

  generarNumeroInventario(): void {
    this.productoService.obtenerProductos(0, 1000).subscribe({
      next: (data: PageProducto) => {
        const productos = data.content ?? [];

        let mayorNumero = 0;

        for (const producto of productos) {
          const numero = Number(producto.numeroInventario);

          if (!isNaN(numero) && numero > mayorNumero) {
            mayorNumero = numero;
          }
        }

        this.producto.numeroInventario = String(mayorNumero + 1);

        this.cargandoNumero = false;

        console.log(
          'Número de inventario generado:',
          this.producto.numeroInventario
        );

        this.cdRef.detectChanges();
      },

      error: (error) => {
        console.error(
          'ERROR AL GENERAR NÚMERO DE INVENTARIO:',
          error
        );

        this.cargandoNumero = false;

        this.mensajeError =
          'No se pudo generar el número de inventario.';

        this.cdRef.detectChanges();
      }
    });
  }

  seleccionarCategoria(): void {
    if (this.producto.categoria === '__nueva__') {
      this.mostrarNuevaCategoria = true;
      this.producto.categoria = '';
    } else {
      this.mostrarNuevaCategoria = false;
    }
  }

  agregarNuevaCategoria(): void {
    const categoria = this.nuevaCategoria.trim();

    if (!categoria) {
      return;
    }

    this.categoriaService.agregarCategoria(categoria);

    this.producto.categoria = categoria;

    this.nuevaCategoria = '';

    this.mostrarNuevaCategoria = false;

    this.cdRef.detectChanges();
  }

  guardarProducto(): void {
    this.mensajeError = '';
    this.guardando = true;
    this.cdRef.detectChanges();

    console.log(
      'PRODUCTO A ENVIAR:',
      this.producto
    );

    this.productoService
      .agregarProducto(this.producto)
      .subscribe({
        next: (respuesta) => {
          console.log(
            'PRODUCTO CREADO:',
            respuesta
          );

          this.guardando = false;

          this.cdRef.detectChanges();

          this.router.navigate([
            '/app/inventario'
          ]);
        },

        error: (error) => {
          console.error(
            'ERROR AL CREAR PRODUCTO:',
            error
          );

          this.guardando = false;

          this.mensajeError =
            'No se pudo crear el producto. Revisa los datos y conexión con el servidor.';

          this.cdRef.detectChanges();
        }
      });
  }

}
