import {
  IsInt,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(150)
  author!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(17)
  isbn!: string;

  @IsInt()
  @Min(0)
  @Max(1000000)
  totalCopies!: number;

  @IsUUID()
  genreId!: string;
}
