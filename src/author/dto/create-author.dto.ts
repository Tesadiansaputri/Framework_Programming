import { IsNotEmpty } from "class-validator";

export class CreateAuthorDto {
    @IsNotEmpty({"message": "Nama author tidak boleh kosong"})
    readonly name: string;
}