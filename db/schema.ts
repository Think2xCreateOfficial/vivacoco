import {sqliteTable,text,integer} from "drizzle-orm/sqlite-core";
export const enquiries=sqliteTable("enquiries",{
 id:text("reference").primaryKey(),
 created:text("submitted_utc").notNull(),
 name:text("customer_name").notNull(),
 phone:text("phone").notNull(),
 city:text("delivery_city").notNull(),
 purpose:text("order_type").notNull(),
 quantity:integer("coconuts").notNull(),
 company:text("business"),
 frequency:text("frequency"),
 eventDate:text("event_date"),
 notes:text("notes"),
 status:text("status").notNull().default("New")
});

export const supportRequests = sqliteTable("support_requests", {
  id: text("reference").primaryKey(),
  created: text("submitted_utc").notNull(),
  topic: text("topic").notNull(),
  name: text("customer_name").notNull(),
  replyChannel: text("reply_channel").notNull(),
  replyValue: text("reply_value").notNull(),
  message: text("message").notNull(),
  orderReference: text("order_reference"),
  status: text("status").notNull().default("New"),
});
