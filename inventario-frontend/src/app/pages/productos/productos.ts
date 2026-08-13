import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { utils, writeFileXLSX } from 'xlsx';

import { ProductoService } from '../../services/producto.service';
import { Producto, PageProducto } from '../../models/producto.model';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class Productos implements OnInit {

  productos: Producto[] = [];

  page = 0;
  size = 10;

  totalPages = 0;
  totalElements = 0;

  productoSeleccionado: Producto | null = null;

  mostrarModal = false;
  modoEdicion = false;

  mostrarConfirmacion = false;

  guardando = false;
  eliminando = false;

  // CONSULTAS
  terminoBusqueda = '';
  campoBusqueda = 'serial';

  // EXPORTAR
  categorias: string[] = [];
  categoriasSeleccionadas: string[] = [];
  nuevaCategoriaExportar = '';


  constructor(
    private productoService: ProductoService,
    private cdRef: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.cargarProductos();
    this.cargarCategorias();

  }


  // =========================
  // PRODUCTOS
  // =========================

  cargarProductos(): void {

    this.productoService
      .obtenerProductos(this.page, this.size)
      .subscribe({

        next: (data: PageProducto) => {

          console.log('PRODUCTOS RECIBIDOS:', data);

          this.productos = data.content ?? [];

          this.totalElements =
            data.totalElements ?? 0;

          this.totalPages =
            data.totalPages ?? 0;

          this.cdRef.detectChanges();

        },

        error: (error) => {

          console.error(
            'ERROR AL OBTENER PRODUCTOS:',
            error
          );

          this.productos = [];

          this.totalElements = 0;

          this.totalPages = 0;

          this.cdRef.detectChanges();

        }

      });

  }


  // =========================
  // CONSULTAS
  // =========================

  buscarProductos(): void {

  const termino = this.terminoBusqueda.trim();

  if (!termino) {
    this.cargarProductos();
    return;
  }

  switch (this.campoBusqueda) {

    case 'numeroInventario': {

      const numero = Number(termino);

      if (isNaN(numero)) {

        alert('El número de inventario debe ser numérico.');

        return;
      }

      this.productoService
        .buscarPorNumeroInventario(numero)
        .subscribe({

          next: (producto) => {

            this.productos = [producto];

            this.totalElements = 1;
            this.totalPages = 1;
            this.page = 0;

            this.cdRef.detectChanges();

          },

          error: (error) => {

            console.error(
              'ERROR AL BUSCAR POR NÚMERO:',
              error
            );

            this.productos = [];
            this.totalElements = 0;
            this.totalPages = 0;

            this.cdRef.detectChanges();

          }

        });

      break;
    }


    case 'serial':

      this.productoService
        .buscarPorSerial(termino)
        .subscribe({

          next: (productos) => {

            this.mostrarResultadosBusqueda(productos);

          },

          error: (error) => {

            console.error(
              'ERROR AL BUSCAR POR SERIAL:',
              error
            );

          }

        });

      break;


    case 'tipo':

      this.productoService
        .buscarPorTipo(termino)
        .subscribe({

          next: (productos) => {

            this.mostrarResultadosBusqueda(productos);

          },

          error: (error) => {

            console.error(
              'ERROR AL BUSCAR POR TIPO:',
              error
            );

          }

        });

      break;


    case 'marca':

      this.productoService
        .buscarPorMarca(termino)
        .subscribe({

          next: (productos) => {

            this.mostrarResultadosBusqueda(productos);

          },

          error: (error) => {

            console.error(
              'ERROR AL BUSCAR POR MARCA:',
              error
            );

          }

        });

      break;


    case 'estado':

      this.productoService
        .buscarPorEstado(termino)
        .subscribe({

          next: (productos) => {

            this.mostrarResultadosBusqueda(productos);

          },

          error: (error) => {

            console.error(
              'ERROR AL BUSCAR POR ESTADO:',
              error
            );

          }

        });

      break;


    case 'categoria':

      this.productoService
        .buscarPorCategoria(termino)
        .subscribe({

          next: (productos) => {

            this.mostrarResultadosBusqueda(productos);

          },

          error: (error) => {

            console.error(
              'ERROR AL BUSCAR POR CATEGORÍA:',
              error
            );

          }

        });

      break;

  }

  }

  mostrarResultadosBusqueda(productos: Producto[]): void {

    this.productos = productos;

    this.totalElements = productos.length;
    this.totalPages = 1;
    this.page = 0;

    console.log(
      'RESULTADOS DE LA CONSULTA:',
      productos
    );

    this.cdRef.detectChanges();

  }


  limpiarBusqueda(): void {

    this.terminoBusqueda = '';

    this.page = 0;

    this.cargarProductos();

  }


  // =========================
  // CATEGORÍAS
  // =========================

  cargarCategorias(): void {

    this.productoService
      .obtenerProductos(0, 1000)
      .subscribe({

        next: (data: PageProducto) => {

          const productos =
            data.content ?? [];

          const categorias =
            productos

              .map(p =>
                p.categoria?.trim()
              )

              .filter(
                (categoria): categoria is string =>
                  !!categoria
              );

          this.categorias = [
            ...new Set(categorias)
          ];

          this.cdRef.detectChanges();

        },

        error: (error) => {

          console.error(
            'ERROR AL CARGAR CATEGORÍAS:',
            error
          );

        }

      });

  }


  agregarCategoriaExportar(): void {

    const categoria =
      this.nuevaCategoriaExportar.trim();

    if (!categoria) {
      return;
    }


    const existe =
      this.categoriasSeleccionadas.some(
        c =>
          c.toLowerCase() ===
          categoria.toLowerCase()
      );


    if (!existe) {

      this.categoriasSeleccionadas.push(
        categoria
      );

    }


    this.nuevaCategoriaExportar = '';

  }


  quitarCategoriaExportar(
    categoria: string
  ): void {

    this.categoriasSeleccionadas =
      this.categoriasSeleccionadas.filter(
        c =>
          c.toLowerCase() !==
          categoria.toLowerCase()
      );

  }


  // =========================
  // EXPORTAR EXCEL
  // =========================

  exportarExcel(): void {

    this.productoService
      .obtenerProductos(0, 1000)
      .subscribe({

        next: (data: PageProducto) => {

          let productosExportar =
            data.content ?? [];


          if (
            this.categoriasSeleccionadas.length > 0
          ) {

            productosExportar =
              productosExportar.filter(producto =>

                this.categoriasSeleccionadas.some(
                  categoria =>

                    categoria.toLowerCase() ===
                    producto.categoria?.toLowerCase()

                )

              );

          }


          if (
            productosExportar.length === 0
          ) {

            alert(
              'No hay productos para exportar.'
            );

            return;

          }


          const datosExcel =
            productosExportar.map(producto => ({

              'Número de inventario':
                producto.numeroInventario,

              'Serial':
                producto.serial,

              'Tipo':
                producto.tipo,

              'Marca':
                producto.marca,

              'Estado':
                producto.estado,

              'Cable':
                producto.cable,

              'Categoría':
                producto.categoria,

              'Observación':
                producto.observacion ?? ''

            }));


          const hoja =
            utils.json_to_sheet(
              datosExcel
            );


          const libro =
            utils.book_new();


          utils.book_append_sheet(
            libro,
            hoja,
            'Inventario'
          );


          writeFileXLSX(
            libro,
            'inventario.xlsx'
          );

        },

        error: (error) => {

          console.error(
            'ERROR AL EXPORTAR:',
            error
          );

        }

      });

  }


  // =========================
  // MODAL
  // =========================

  abrirDetalle(
    producto: Producto
  ): void {

    this.productoSeleccionado = {
      ...producto
    };

    this.mostrarModal = true;

    this.modoEdicion = false;

    this.cdRef.detectChanges();

  }


  cerrarModal(): void {

    this.mostrarModal = false;

    this.modoEdicion = false;

    this.productoSeleccionado = null;

    this.cdRef.detectChanges();

  }


  activarEdicion(): void {

    this.modoEdicion = true;

    this.cdRef.detectChanges();

  }


  cancelarEdicion(): void {

    if (!this.productoSeleccionado) {
      return;
    }


    const productoOriginal =
      this.productos.find(
        p =>
          p.id ===
          this.productoSeleccionado?.id
      );


    if (productoOriginal) {

      this.productoSeleccionado = {
        ...productoOriginal
      };

    }


    this.modoEdicion = false;

    this.cdRef.detectChanges();

  }


  // =========================
  // ACTUALIZAR
  // =========================

  guardarCambios(): void {

    if (!this.productoSeleccionado?.id) {

      console.error(
        'NO HAY ID DEL PRODUCTO'
      );

      return;

    }


    const id =
      this.productoSeleccionado.id;


    this.guardando = true;

    this.cdRef.detectChanges();


    this.productoService
      .actualizarProducto(
        id,
        this.productoSeleccionado
      )
      .subscribe({

        next: (productoActualizado) => {

          const indice =
            this.productos.findIndex(
              p =>
                p.id === id
            );


          if (indice !== -1) {

            this.productos[indice] =
              productoActualizado;

          }


          this.productoSeleccionado =
            {
              ...productoActualizado
            };


          this.modoEdicion = false;

          this.guardando = false;

          this.cdRef.detectChanges();

        },

        error: (error) => {

          console.error(
            'ERROR AL ACTUALIZAR:',
            error
          );

          console.error(
            'STATUS:',
            error.status
          );

          console.error(
            'ERROR BACKEND:',
            error.error
          );

          this.guardando = false;

          this.cdRef.detectChanges();

        }

      });

  }


  // =========================
  // ELIMINAR
  // =========================

  pedirConfirmacionEliminar(
    producto: Producto
  ): void {

    this.productoSeleccionado =
      {
        ...producto
      };

    this.mostrarConfirmacion = true;

    this.cdRef.detectChanges();

  }


  cancelarEliminar(): void {

    this.mostrarConfirmacion = false;

    this.productoSeleccionado = null;

    this.cdRef.detectChanges();

  }


  confirmarEliminar(): void {

    if (!this.productoSeleccionado?.id) {

      return;

    }


    const id =
      this.productoSeleccionado.id;


    this.eliminando = true;

    this.cdRef.detectChanges();


    this.productoService
      .eliminarProducto(id)
      .subscribe({

        next: () => {

          this.productos =
            this.productos.filter(
              p =>
                p.id !== id
            );


          this.totalElements--;

          this.mostrarConfirmacion = false;

          this.productoSeleccionado = null;

          this.eliminando = false;

          this.cdRef.detectChanges();

        },

        error: (error) => {

          console.error(
            'ERROR AL ELIMINAR:',
            error
          );

          console.error(
            'STATUS:',
            error.status
          );

          console.error(
            'ERROR BACKEND:',
            error.error
          );

          this.eliminando = false;

          this.cdRef.detectChanges();

        }

      });

  }


  // =========================
  // PAGINACIÓN
  // =========================

  paginaAnterior(): void {

    if (this.page > 0) {

      this.page--;

      this.cargarProductos();

    }

  }


  paginaSiguiente(): void {

    if (
      this.page <
      this.totalPages - 1
    ) {

      this.page++;

      this.cargarProductos();

    }

  }

}