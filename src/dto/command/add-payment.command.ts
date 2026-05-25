import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class AddPaymentCommand {
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  amount: number;
}
