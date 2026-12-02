import { IsInt, IsNotEmpty, IsNumber, IsOptional, Min } from "class-validator";

export class CreateBookDto {
    @IsNotEmpty({ message: 'Title harus diisi' })
    readonly title: string;

    @IsNotEmpty({ message: 'Author harus diisi' })
    readonly author: string;

    @IsNotEmpty({ message: 'ISBN harus diisi' })
    readonly isbn: string;

    @IsNotEmpty({ message: 'Published year harus diisi' })
    @IsInt({ message: 'Published year must be an integer' })
    readonly publishedYear: number;

    @IsOptional()
    @IsNumber({}, { message: 'Price harus berupa angka' })
    @Min(0, { message: 'Price tidak boleh negatif' })
    readonly price?: number;

    @IsOptional()
    @IsInt({ message: 'Stock harus berupa bilangan bulat' })
    @Min(0, { message: 'Stock tidak boleh negatif' })
    readonly stock?: number;
}
