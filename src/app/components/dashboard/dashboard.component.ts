import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Subject, takeUntil } from 'rxjs';

import { WidgetService } from '../../services/widget.service';
import { WidgetDefinition, WidgetInstance, DashboardOptions } from '../../models/widget.interface';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    DragDropModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  widgets: WidgetInstance[] = [];
  options: DashboardOptions;
  private destroy$ = new Subject<void>();

  private widgetService = inject(WidgetService);

  constructor() {
    this.options = {
      widgetButtons: true,
      widgetDefinitions: [
        { name: 'random', directive: 'wt-scope-watch', attrs: { value: 'randomValue' } },
        { name: 'time', directive: 'wt-time' },
        { name: 'datamodel', directive: 'wt-scope-watch', dataAttrName: 'value' },
        { name: 'resizable', templateUrl: 'app/template/resizable.html', attrs: { class: 'demo-widget-resizable' } },
        { name: 'fluid', directive: 'wt-fluid', size: { width: '50%', height: '250px' } }
      ],
      defaultWidgets: [
        { name: 'random' },
        { name: 'time' },
        { name: 'datamodel' },
        { name: 'random', style: { width: '50%', minWidth: '39%' } },
        { name: 'time', style: { width: '50%' } }
      ],
      storage: localStorage,
      storageId: 'demo_simple'
    };
  }

  ngOnInit() {
    this.widgetService.setOptions(this.options);
    this.widgetService.widgets$
      .pipe(takeUntil(this.destroy$))
      .subscribe(widgets => this.widgets = widgets);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  addWidget(widgetDef: WidgetDefinition) {
    this.widgetService.addWidget({ name: widgetDef.name });
  }

  prependWidget() {
    this.widgetService.prependWidget({ name: 'random', title: 'Prepend Widget' });
  }

  removeWidget(widget: WidgetInstance) {
    this.widgetService.removeWidget(widget);
  }

  clearWidgets() {
    this.widgetService.clearWidgets();
  }

  resetToDefault() {
    this.widgetService.resetToDefault();
  }

  onDrop(event: CdkDragDrop<WidgetInstance[]>) {
    moveItemInArray(this.widgets, event.previousIndex, event.currentIndex);
    this.widgetService['saveDashboard']();
  }
}
