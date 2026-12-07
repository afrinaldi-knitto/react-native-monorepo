interface CellCallbackData<T> {
  rowData: T;
}

interface ApiResponse<T> {
  message: string
  data: T
}