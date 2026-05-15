import { ErrorHandler, Injectable } from '@angular/core';

/**
 * Глобальный обработчик ошибок приложения
 * Централизованно обрабатывает и логирует все необработанные ошибки
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    const errorMessage = this.getErrorMessage(error);

    this.logError(errorMessage);
    this.notifyUser(errorMessage);
  }

  /**
   * Извлекает сообщение об ошибке из различных форматов ошибок
   */
  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message || 'Неизвестная ошибка';
    }

    if (typeof error === 'string') {
      return error;
    }

    return 'Произошла непредвиденная ошибка';
  }

  private logError(_message: string): void {
    // TODO:
    // this.loggingService.error(message, context);
  }

  private notifyUser(_message: string): void {
    // TODO:
    // this.toastService.error(message);
  }
}
