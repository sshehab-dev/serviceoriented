import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type NotificationDocument = HydratedDocument<Notification>;

@Schema({ timestamps: true, collection: 'notifications' })
export class Notification {
  @Prop({ required: true, index: true })
  userId!: string;

  @Prop({ required: true, index: true })
  orderId!: string;

  @Prop({ required: true })
  orderNumber!: string;

  @Prop({
    required: true,
    enum: ['ORDER_CREATED', 'ORDER_STATUS_UPDATED', 'ORDER_CANCELLED'],
  })
  eventType!: string;

  @Prop({ required: true })
  status!: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  message!: string;

  @Prop({ default: false })
  read!: boolean;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
