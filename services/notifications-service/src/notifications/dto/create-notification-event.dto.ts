import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class CreateNotificationEventDto {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  orderId!: string;

  @IsString()
  @IsNotEmpty()
  orderNumber!: string;

  @IsIn(['ORDER_CREATED', 'ORDER_STATUS_UPDATED', 'ORDER_CANCELLED'])
  eventType!: 'ORDER_CREATED' | 'ORDER_STATUS_UPDATED' | 'ORDER_CANCELLED';

  @IsString()
  @IsNotEmpty()
  status!: string;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  message!: string;
}
