import { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { AppLoggerService } from '../logger/app-logger.service';
import { LoggingInterceptor } from './logging.interceptor';

/**
 * Suite de pruebas unitarias para el interceptor AOP `LoggingInterceptor`.
 * Verifica que registre las peticiones HTTP entrantes y completadas sin alterar la respuesta.
 */
describe('LoggingInterceptor', () => {
  it('should log incoming and completed HTTP requests and preserve payload', async () => {
    const loggerMock = {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    } as unknown as AppLoggerService;

    const interceptor = new LoggingInterceptor(loggerMock);

    const contextMock = {
      getType: () => 'http',
      getClass: () => ({ name: 'SamplesController' }),
      getHandler: () => ({ name: 'findAll' }),
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          originalUrl: '/api/samples',
        }),
      }),
    } as unknown as ExecutionContext;

    const nextMock: CallHandler = {
      handle: () => of([{ id: '1' }]),
    };

    const result = await lastValueFrom(interceptor.intercept(contextMock, nextMock));

    expect(result).toEqual([{ id: '1' }]);
    expect(loggerMock.log).toHaveBeenCalledTimes(2);
  });
});
