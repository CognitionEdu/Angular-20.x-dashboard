export interface WidgetDefinition {
  name: string;
  directive?: string;
  templateUrl?: string;
  template?: string;
  attrs?: Record<string, unknown>;
  dataAttrName?: string;
  dataModelType?: unknown;
  size?: {
    width?: string;
    height?: string;
    minWidth?: string;
  };
}

export interface WidgetInstance {
  name: string;
  title: string;
  style?: Record<string, unknown>;
  size?: {
    width?: string;
    height?: string;
    minWidth?: string;
  };
  containerStyle?: Record<string, unknown>;
  contentStyle?: Record<string, unknown>;
  enableVerticalResize?: boolean;
  editingTitle?: boolean;
}

export interface DashboardOptions {
  widgetButtons?: boolean;
  widgetDefinitions: WidgetDefinition[];
  defaultWidgets: Partial<WidgetInstance>[];
  storage?: Storage;
  storageId?: string;
  hideToolbar?: boolean;
  hideWidgetSettings?: boolean;
  hideWidgetClose?: boolean;
  hideWidgetName?: boolean;
  explicitSave?: boolean;
  unsavedChangeCount?: number;
}
