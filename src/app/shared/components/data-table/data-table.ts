import { Component, input, output, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Input } from '../input/input';
import { Datepicker } from '../datepicker/datepicker';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    Input,
    Datepicker,
  ],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable {
  loading = input<boolean>(false);
  showDateFilter = input<boolean>(false);

  /** Modo servidor: paginação e busca são tratados pelo pai (emit eventos) */
  serverSide = input<boolean>(false);
  /** Quando serverSide: total de registros no servidor */
  totalCount = input<number>(0);
  /** Quando serverSide: índice da página (0-based) */
  pageIndex = input<number>(0);
  /** Quando serverSide: tamanho da página */
  pageSize = input<number>(10);
  /** Opções de tamanho de página quando serverSide */
  pageSizeOptions = input<number[]>([5, 10, 25, 50, 100]);

  /** Emitido quando a página muda (apenas em serverSide) */
  pageChange = output<PageEvent>();
  /** Emitido quando o texto da busca muda (apenas em serverSide) */
  searchChange = output<string>();

  startDate = signal<Date | null>(null);
  endDate = signal<Date | null>(null);

  onSearch(value: string) {
    if (this.serverSide()) {
      this.searchChange.emit(value);
    }
  }

  onPageEvent(event: PageEvent) {
    if (this.serverSide()) {
      this.pageChange.emit(event);
    }
  }

  onStartDateChange(date: any) {
    if (date instanceof Date) {
      this.startDate.set(date);
    } else {
      this.startDate.set(null);
    }
    this.applyDateFilter();
  }

  onEndDateChange(date: any) {
    if (date instanceof Date) {
      this.endDate.set(date);
    } else {
      this.endDate.set(null);
    }
    this.applyDateFilter();
  }

  private applyDateFilter() {
    // Lógica de filtro por data (backend ou local)
  }
}