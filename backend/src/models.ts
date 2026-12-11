import { DataTypes, Model, Sequelize } from 'sequelize';
const url = process.env.DATABASE_URL;
if (!url) throw new Error('Configure DATABASE_URL.');
export const db = new Sequelize(url, { logging: false, define: { timestamps: false, underscored: true } });
const id = { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true };
export class Product extends Model {
  declare id: number;
  declare name: string;
  declare priceCents: number;
  declare stock: number;
}
Product.init({ id, name: DataTypes.TEXT, priceCents: DataTypes.INTEGER, stock: DataTypes.INTEGER },
  { sequelize: db, tableName: 'products' });
export class Order extends Model { declare id: number; }
Order.init({ id, totalCents: DataTypes.INTEGER, purchasedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW } },
  { sequelize: db, tableName: 'orders' });
export class OrderItem extends Model {}
OrderItem.init({ id, quantity: DataTypes.INTEGER, unitPriceCents: DataTypes.INTEGER,
  orderId: DataTypes.INTEGER, productId: DataTypes.INTEGER }, { sequelize: db, tableName: 'order_items' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
