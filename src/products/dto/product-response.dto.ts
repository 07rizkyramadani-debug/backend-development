import { Expose } from 'class-transformer';

export class ProductResponseDto {
  @Expose()
  readonly id: number;

  @Expose()
  readonly name: string;

  @Expose()
  readonly slug: string;

  @Expose()
  readonly price: number;

  @Expose()
  readonly stock: number;

  @Expose()
  readonly category?: string;

  @Expose()
  readonly description?: string;

  @Expose()
  readonly createdBy?: number;
}