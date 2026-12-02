import { IsNotEmpty } from "class-validator";

export class CreateCustomerDto {
    @IsNotEmpty({"message": "Nama customer tidak boleh kosong"})
    readonly name: string;
}