import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';

/**
 * Builds list/get/create/update/remove handlers for a user-owned model.
 * Every query is filtered by { user: req.user.id }, so users can only ever
 * see or change their own records.
 *
 * options:
 *  - fields:     whitelist of body fields that may be written
 *  - validate:   async (data, req, { isUpdate }) => void, throws ErrorResponse
 *  - buildQuery: (req) => extra filter for list
 *  - sort:       (req) => sort object for list
 *  - populate:   populate spec for reads
 *  - onDelete:   async (doc, req) => void, cleanup after deletion
 *  - label:      name used in error messages
 */
export default function crudFactory(Model, options) {
  const {
    fields,
    validate = async () => {},
    buildQuery = () => ({}),
    sort = () => ({ createdAt: -1 }),
    populate,
    onDelete,
    label = 'Record',
  } = options;

  const pick = (body = {}) => {
    const data = {};
    for (const f of fields) {
      if (body[f] !== undefined) {
        // Treat empty strings as "clear this optional field"
        data[f] = typeof body[f] === 'string' ? body[f].trim() : body[f];
        if (data[f] === '') data[f] = null;
      }
    }
    return data;
  };

  const checkId = (id) => {
    if (!mongoose.isValidObjectId(id)) throw new ErrorResponse(`${label} not found`, 404);
  };

  const withPopulate = (query) => (populate ? query.populate(populate) : query);

  const list = asyncHandler(async (req, res) => {
    const filter = { ...buildQuery(req), user: req.user.id };
    const items = await withPopulate(Model.find(filter).sort(sort(req)));
    res.json({ success: true, count: items.length, data: items });
  });

  const getOne = asyncHandler(async (req, res) => {
    checkId(req.params.id);
    const item = await withPopulate(Model.findOne({ _id: req.params.id, user: req.user.id }));
    if (!item) throw new ErrorResponse(`${label} not found`, 404);
    res.json({ success: true, data: item });
  });

  const create = asyncHandler(async (req, res) => {
    const data = pick(req.body);
    // Drop nulls on create so schema defaults apply
    for (const k of Object.keys(data)) if (data[k] === null) delete data[k];
    await validate(data, req, { isUpdate: false });
    const item = await Model.create({ ...data, user: req.user.id });
    const result = populate ? await item.populate(populate) : item;
    res.status(201).json({ success: true, data: result });
  });

  const update = asyncHandler(async (req, res) => {
    checkId(req.params.id);
    const data = pick(req.body);
    if (Object.keys(data).length === 0) throw new ErrorResponse('No valid fields to update', 400);
    await validate(data, req, { isUpdate: true });
    const item = await withPopulate(
      Model.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { $set: data }, {
        new: true,
        runValidators: true,
      }),
    );
    if (!item) throw new ErrorResponse(`${label} not found`, 404);
    res.json({ success: true, data: item });
  });

  const remove = asyncHandler(async (req, res) => {
    checkId(req.params.id);
    const item = await Model.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!item) throw new ErrorResponse(`${label} not found`, 404);
    if (onDelete) await onDelete(item, req);
    res.json({ success: true, data: {} });
  });

  return { list, getOne, create, update, remove };
}
