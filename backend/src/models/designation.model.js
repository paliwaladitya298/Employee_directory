import mongoose from 'mongoose';

const designationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Designation name is required'],
      trim: true,
      minlength: [2, 'Designation name must be at least 2 characters'],
      maxlength: [100, 'Designation name cannot exceed 100 characters'],
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required for a designation'],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

designationSchema.index({ name: 1, departmentId: 1 }, { unique: true });

const Designation = mongoose.model('Designation', designationSchema);

export default Designation;
