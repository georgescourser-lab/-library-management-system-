import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateBookDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  author?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(17)
  isbn?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000000)
  totalCopies?: number;

  @IsOptional()
  @IsUUID()
  genreId?: string;
}
