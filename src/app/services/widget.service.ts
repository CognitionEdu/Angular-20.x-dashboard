import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { WidgetInstance, DashboardOptions } from '../models/widget.interface';

@Injectable({
  providedIn: 'root'
})
export class WidgetService {
  private widgetsSubject = new BehaviorSubject<WidgetInstance[]>([]);
  public widgets$ = this.widgetsSubject.asObservable();
  
  private widgetCounter = 1;
  private options: DashboardOptions | null = null;

  setOptions(options: DashboardOptions) {
    this.options = options;
    this.loadWidgets();
  }

  addWidget(widgetDef: Partial<WidgetInstance>, doNotSave = false): WidgetInstance {
    const widget = this.createWidget(widgetDef);
    const currentWidgets = this.widgetsSubject.value;
    this.widgetsSubject.next([...currentWidgets, widget]);
    
    if (!doNotSave) {
      this.saveDashboard();
    }
    
    return widget;
  }

  prependWidget(widgetDef: Partial<WidgetInstance>, doNotSave = false): WidgetInstance {
    const widget = this.createWidget(widgetDef);
    const currentWidgets = this.widgetsSubject.value;
    this.widgetsSubject.next([widget, ...currentWidgets]);
    
    if (!doNotSave) {
      this.saveDashboard();
    }
    
    return widget;
  }

  removeWidget(widget: WidgetInstance) {
    const currentWidgets = this.widgetsSubject.value;
    const index = currentWidgets.findIndex(w => w === widget);
    if (index > -1) {
      currentWidgets.splice(index, 1);
      this.widgetsSubject.next([...currentWidgets]);
      this.saveDashboard();
    }
  }

  clearWidgets(doNotSave = false) {
    this.widgetsSubject.next([]);
    if (!doNotSave) {
      this.saveDashboard();
    }
  }

  resetToDefault() {
    if (this.options?.defaultWidgets) {
      this.loadWidgetsFromArray(this.options.defaultWidgets);
      this.saveDashboard();
    }
  }

  private createWidget(widgetDef: Partial<WidgetInstance>): WidgetInstance {
    const definition = this.options?.widgetDefinitions.find(def => def.name === widgetDef.name);
    if (!definition) {
      throw new Error(`Widget ${widgetDef.name} is not found.`);
    }

    return {
      name: widgetDef.name || definition.name,
      title: widgetDef.title || definition.name || `Widget ${this.widgetCounter++}`,
      size: { width: '33%', ...definition.size, ...widgetDef.size },
      containerStyle: { width: '33%', ...widgetDef.containerStyle },
      contentStyle: { ...widgetDef.contentStyle },
      enableVerticalResize: true,
      editingTitle: false,
      ...widgetDef
    };
  }

  private saveDashboard() {
    if (this.options?.storage && this.options?.storageId) {
      const widgets = this.widgetsSubject.value.map(w => ({
        name: w.name,
        title: w.title,
        style: w.style,
        size: w.size
      }));
      this.options.storage.setItem(this.options.storageId, JSON.stringify(widgets));
    }
  }

  private loadWidgets() {
    if (this.options?.storage && this.options?.storageId) {
      const saved = this.options.storage.getItem(this.options.storageId);
      if (saved) {
        try {
          const widgets = JSON.parse(saved);
          this.loadWidgetsFromArray(widgets);
          return;
        } catch {
          console.warn('Failed to parse saved widgets');
        }
      }
    }
    
    if (this.options?.defaultWidgets) {
      this.loadWidgetsFromArray(this.options.defaultWidgets);
    }
  }

  private loadWidgetsFromArray(widgets: Partial<WidgetInstance>[]) {
    this.clearWidgets(true);
    widgets.forEach(widgetDef => this.addWidget(widgetDef, true));
  }
}
