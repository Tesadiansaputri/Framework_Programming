import { IsNotEmpty } from "class-validator";

export class CreateCustomerAddressDto {
    @IsNotEmpty({"message": "Alamat customer tidak boleh kosong"})
    readonly address: string;
}