import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { ProductoService } from '../../services/producto.service';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    BaseChartDirective
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  productos: Producto[] = [];

  totalProductos = 0;

  pieChartData: ChartData<'pie', number[], string> = {
    labels: [],
    datasets: [
      {
        data: []
      }
    ]
  };

  pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right'
      }
    }
  };

  constructor(
    private productoService: ProductoService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarEstadisticas();
  }

  cargarEstadisticas(): void {

    console.log('DASHBOARD: solicitando productos');

    this.productoService
      .obtenerProductos(0, 1000)
      .subscribe({

        next: (data) => {

          console.log('DASHBOARD: respuesta recibida:', data);

          this.productos = data.content ?? [];

          this.totalProductos =
            data.totalElements ?? this.productos.length;

          console.log(
            'DASHBOARD: productos:',
            this.productos
          );

          console.log(
            'DASHBOARD: total:',
            this.totalProductos
          );

          this.generarGraficoCategorias();

          this.cdRef.detectChanges();

        },

        error: (error) => {

          console.error(
            'DASHBOARD: ERROR AL OBTENER PRODUCTOS:',
            error
          );

          console.error(
            'STATUS:',
            error.status
          );

          console.error(
            'ERROR:',
            error.error
          );

        }

      });

  }

  generarGraficoCategorias(): void {

    const conteo = new Map<string, number>();

    for (const producto of this.productos) {

      const categoria =
        producto.categoria?.trim() || 'Sin categoría';

      conteo.set(
        categoria,
        (conteo.get(categoria) ?? 0) + 1
      );

    }

    console.log(
      'DASHBOARD: categorías:',
      conteo
    );

    const palette = [
      '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b', '#3b82f6', '#14b8a6'
    ];

    this.pieChartData = {
      labels: Array.from(conteo.keys()),
      datasets: [
        {
          data: Array.from(conteo.values()),
          backgroundColor: palette.slice(0, conteo.size)
        }
      ]
    };

    this.cdRef.detectChanges();

  }

}