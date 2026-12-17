import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ThrottlerModule } from '@nestjs/throttler';
import { AopModule } from './aop/aop.module';
import { SamplesModule } from './modules/samples/samples.module';

/**
 * Módulo raíz de la aplicación de exploración planetaria.
 * Orquesta la configuración global, GraphQL (Apollo Server), limitación de tasa,
 * los aspectos transversales (`AopModule`) y el módulo de muestras (`SamplesModule`).
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      sortSchema: true,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      context: ({ req, res }) => ({ req, res }),
    }),
    AopModule,
    SamplesModule,
  ],
})
export class AppModule {}
