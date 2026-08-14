import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProductoService } from '../../services/producto.service';
import { Producto, PageProducto } from '../../models/producto.model';
import { CategoriaService } from '../../services/categoria.service';
import { NotificacionService } from '../../services/notificacion.service';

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
    private notificacion: NotificacionService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.generarNumeroInventario();

  }

  generarNumeroInventario(): void {

    this.productoService
      .obtenerProductos(0, 1000)
      .subscribe({

        next: (data: PageProducto) => {

          const productos = data.content ?? [];

          let mayorNumero = 0;

          for (const producto of productos) {

            const numero = Number(producto.numeroInventario);

            if (!isNaN(numero) && numero > mayorNumero) {

              mayorNumero = numero;

            }

          }

          this.producto.numeroInventario =
            String(mayorNumero + 1);

          this.cargandoNumero = false;

          this.cdRef.detectChanges();

        },

        error: () => {

          this.cargandoNumero = false;

          this.mensajeError =
            'No se pudo generar el número de inventario.';

          this.notificacion.error(
            'Error de conexión',
            'No se pudo obtener el último número de inventario. Verifica que el backend esté activo.'
          );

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

    this.productoService
      .agregarProducto(this.producto)
      .subscribe({

        next: () => {

          this.guardando = false;

          this.notificacion.exito(
            'Producto creado',
            `El producto #${this.producto.numeroInventario} fue registrado correctamente.`
          );

          this.cdRef.detectChanges();

          this.router.navigate([
            '/app/inventario'
          ]);

        },

        error: (error) => {

          this.guardando = false;

          if (error.status === 409) {

            this.mensajeError =
              'Ya existe un producto con ese número de inventario o serial.';

            this.notificacion.error(
              'Duplicado detectado',
              'Ya existe un producto con ese número de inventario o serial.'
            );

          } else if (error.status === 0) {

            this.mensajeError =
              'No se pudo conectar con el servidor.';

            this.notificacion.error(
              'Sin conexión',
              'No se pudo conectar con el servidor. Verifica que el backend esté activo.'
            );

          } else {

            this.mensajeError =
              'No se pudo crear el producto. Revisa los datos.';

            this.notificacion.error(
              'Error al crear',
              'No se pudo crear el producto. Inténtalo de nuevo.'
            );

          }

          this.cdRef.detectChanges();

        }

      });

  }

}